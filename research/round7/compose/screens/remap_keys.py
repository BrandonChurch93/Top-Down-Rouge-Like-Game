"""Remap keys (list id remap_keys; GAME-PLAN-settings.md lines 55, 183 to 199, 207 to 240; RULINGS-6 M23 to M26a, rules
WL and FX; RULINGS-7 TX2 to TX4).
A full view opened from Settings, Controls: the heads `Primary` and `Secondary`, one list of the 17 actions that
scrolls, and `RESET TO DEFAULTS` fixed at the foot. Selecting a slot opens the small capture prompt. The iPad (a
keyboard attached) and the computer only: a touch-only phone has no such row (M17).

RULINGS-G2 Part 2 (blocks `remap_keys 11`, `12` in part2/menus_a.md; SHARED N8, S9; P2-52, P2-55): the view takes the
Settings panel form: one tall panel, the head of the first form with REMAP KEYS, Back's arrow box inside the head at
its left on the title's line, the title centred on the panel; the list at the panel's full width; an action's name
in `label`; two slots as `small` plates; the column heads in `section`; `RESET TO DEFAULTS` `second` at the foot
right, outside the scroll (M23).
Since the library's stamp of 2:29 AM MT, Dec 1, every part is the library's: the tall panel's box
(w.tall_panel_box), the head with Back inside it (w.panel(head=, back=True)), the well of lined rows
(w.lined_well) and the small cap inside a slot (w.cap(slot=True)).
Run:  python3 make.py remap_keys --text-scale all --no-render
"""
import math
from dk import chrome, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, F, el, text, width_of, TOL

ID = 'remap_keys'
TITLE = 'Remap keys'
SHEETS = []                         # never painted: Round 5 and Round 6 hold no picture of it (the list says never_drawn)
SHAPES = ['ipad', 'computer']       # STATED the list's entry; GAME-PLAN-settings.md line 55; M17

WIDEST_KEY = 'PageDown'             # STATED GAME-PLAN-text.md line 651: the widest key name the plan lists; a slot is as wide
DASH = '-'                          # STATED KIT-PARTS.md line 210 (G13): an empty slot is the key cap, dimmed, with a dash
FX_LABEL = 'Layout fixture: values not modelled'      # STATED rule FX (LEAD-RULINGS.md line 159)

ACTIONS = ['move_up', 'move_down', 'move_left', 'move_right', 'pause', 'reroll', 'banish', 'hold', 'skip', 'quick_pick_1',
           'quick_pick_2', 'quick_pick_3', 'previous_tab', 'next_tab', 'turn_plinth_left', 'turn_plinth_right', 'open_settings']
UP, DOWN, LEFT, RIGHT = '\u2191', '\u2193', '\u2190', '\u2192'      # an arrow key shows its own mark, as the hardware prints it
# The default keys, primary and secondary (STATED GAME-PLAN-settings.md lines 187 to 197 and 207 to 228).
DEFAULT_KEYS = {
    'move_up': ('W', UP), 'move_down': ('S', DOWN), 'move_left': ('A', LEFT), 'move_right': ('D', RIGHT), 'pause': ('Esc', 'P'),
    'reroll': ('R', None), 'banish': ('B', None), 'hold': ('H', None), 'skip': ('S', None), 'quick_pick_1': ('1', None),
    'quick_pick_2': ('2', None), 'quick_pick_3': ('3', None), 'previous_tab': ('Q', None), 'next_tab': ('E', None),
    'turn_plinth_left': ('[', 'J'), 'turn_plinth_right': (']', 'L'), 'open_settings': ('G', None)}
# The controller list of M26a: the same actions less the four Move rows, one slot each (lines 187 to 197, 207 to 228).
# A logical button; the cap shows the family's own name of it. None: no button by default (the D-pad and A pick a card).
PAD_ACTIONS = ACTIONS[4:]
DEFAULT_PAD = {'pause': 'menu', 'reroll': 'west', 'banish': 'north', 'hold': 'lb', 'skip': 'rb', 'previous_tab': 'lb', 'next_tab': 'rb',
               'turn_plinth_left': 'lt', 'turn_plinth_right': 'rt', 'open_settings': 'menu'}
PAD_KIND = {'south': 'cap.round', 'east': 'cap.round', 'west': 'cap.round', 'north': 'cap.round', 'lb': 'cap.bumper', 'rb': 'cap.bumper',
            'lt': 'cap.trigger', 'rt': 'cap.trigger', 'menu': 'cap.small'}
# STATED GAME-PLAN-settings.md lines 187 to 197 (the table of the three families); PlayStation's four face buttons
# carry their shapes, as the hardware prints them (GAME-PLAN-text.md line 651; KIT cap.round: letter or shape by code).
FAMILY = {
    'xbox': {'south': 'A', 'east': 'B', 'west': 'X', 'north': 'Y', 'lb': 'LB', 'rb': 'RB', 'lt': 'LT', 'rt': 'RT', 'menu': 'Menu'},
    'playstation': {'south': '\u2715', 'east': '\u25cb', 'west': '\u25a1', 'north': '\u25b3', 'lb': 'L1', 'rb': 'R1', 'lt': 'L2', 'rt': 'R2',
                    'menu': 'Options'},
    'nintendo': {'south': 'B', 'east': 'A', 'west': 'Y', 'north': 'X', 'lb': 'L', 'rb': 'R', 'lt': 'ZL', 'rt': 'ZR', 'menu': '+'}}
BACK_BUTTON = 'east'                # STATED line 190: Back is B on Xbox, Circle on PlayStation, A on Nintendo: the east face
# key_caps: a player's own second keys, so that every cap the plan names stands in one picture (rule FX). They lie on the
# last seven rows: the rows in view when the list is scrolled to its end on the iPad at Text size 100% (eight rows of
# 61 pt), where a row higher up is out of the picture.
CAPS_FIXTURE = {'quick_pick_2': ('2', 'Space'), 'quick_pick_3': ('3', 'Enter'), 'previous_tab': ('Q', 'PageUp'),
                'next_tab': ('E', 'PageDown'), 'turn_plinth_left': ('[', LEFT), 'turn_plinth_right': (']', RIGHT),
                'open_settings': ('G', 'Tab')}


def moments():
    def mo(mid, entry, note, **state):
        return {'id': mid, 'entry': entry, 'state': state, 'note': note, 'shapes': SHAPES}
    opened = 'Settings, Controls, Remap keys'
    return [
        mo('list', opened, 'The 17 actions with their default keys, a dash in each empty second slot; RESET TO DEFAULTS at the foot. '
           'Computer: keys last used, the ring on the first slot, the legend. iPad: touch last used, no ring and no legend'),
        mo('capture', opened + ', the Primary slot of Reroll', 'The capture prompt over the view: Reroll, Primary, Press any key, or Esc '
           'to cancel, one CANCEL; the slot under it waits (the cap in its listening state)', capture=('reroll', 0)),
        mo('capture_pad', opened + ', a controller attached, the Controller tab, the slot of Reroll', 'Not in the list; asked by the '
           'lead (P2C-61 (e)) so that `menu.remap.capture_pad` has a layout: the capture prompt over the controller list: Reroll, '
           'Press a button, or B to cancel, one CANCEL; the slot under it waits', pad='xbox', device='pad', capture=('reroll', 0)),
        mo('swap', 'Capture for Reroll, press B', 'Reroll takes B and Banish takes R: both rows are marked until the next press; '
           'the ring is back on the slot that was set', keys={'reroll': ('B', None), 'banish': ('R', None)}, marked=['reroll', 'banish'],
           focus=('reroll', 0)),
        mo('after_reset', 'After a change, RESET TO DEFAULTS', 'Every row back to its default keys; no row is marked; with keys last '
           'used the ring stays on RESET TO DEFAULTS', focus='reset'),
        mo('key_caps', opened + ', keys last used, scrolled to the end', f'The key caps: letters, digits, the brackets, the arrow marks, '
           f'Space, Enter, Tab, PageUp, PageDown in the slots, and Esc and Enter in the legend. {FX_LABEL}: the second keys are a '
           f'player\'s own, set on the last seven rows so that every cap stands in one picture (the up and down marks stand in `list`)', keys=CAPS_FIXTURE, device='keys', scroll='end', focus=('next_tab', 1),
           fixture=True),
        mo('controller_caps', opened + ', a controller attached, the Controller tab', 'The controller list of M26a with the Xbox caps '
           '(Button prompts Auto falls back to Xbox): 13 actions, one slot each, the KEYBOARD and CONTROLLER tabs, the controller legend',
           pad='xbox', device='pad'),
        mo('controller_caps_playstation', 'As controller_caps, Button prompts PlayStation', 'Not in the list; the second of the three '
           'families the entry names: the PlayStation caps', pad='playstation', device='pad'),
        mo('controller_caps_nintendo', 'As controller_caps, Button prompts Nintendo', 'Not in the list; the third family: the Nintendo '
           'caps', pad='nintendo', device='pad'),
    ]


# ------------------------------------------------------------------ private parts (dk.box, dk.el, dk.widgets, named sizes)
def cap_kind(glyph): return 'key.square' if len(glyph) == 1 else 'key.wide'


def cap_w(S, glyph, kind=None):
    """How wide the library draws that cap."""
    return w.cap(S, Box(0, 0, 100000, S.grown(S.cap_slot_h, 'small')), glyph, kind=kind, slot=True).b.w


COLS = ['menu.remap.primary', 'menu.remap.secondary']


def slot_w(S):
    """A slot is as wide as the widest key name with the row's padding each side, and never narrower than the word
    of its column's head, so the two columns stand straight under their heads."""
    heads_w = max(math.ceil(width_of(S, K(k), 'section')) + 2 for k in COLS)
    return max(S.small_min_w, cap_w(S, WIDEST_KEY) + 2 * S.pad, heads_w)


def slot_h(S): return w.tap_h(S, S.small_h)         # its touch space


def slot_gap(S):
    """Between the two slots of a row. PROPOSAL of the Saves writer (round 3 read, Dec 2): the page's gap, and never
    less than twice the focus ring's reach (w.ring_reach), so the ring of one slot stands as far from the slot beside
    it as from its own plate (seen on `out/remap_keys/list_computer.webp`, round 3: the ring 4 from the next slot).
    One figure whichever device was last used, so the columns do not move when a ring comes."""
    return max(S.gap, 2 * w.ring_reach(S))


def _find(e, name):
    """The element of that name in what the library gave back (an element, or a list of them)."""
    if isinstance(e, (list, tuple)): return next((r for r in (_find(x, name) for x in e) if r), None)
    if hasattr(e, 'element'): e = e.element()
    if e.get('name') == name: return e
    return _find(e.get('children', []), name)


LOWER_MOST = 0.94                 # P2C-161 (d) (1): a list's rows are lowered by 6% at the most
ROW_PART = 'plate.row'            # worn only by a row a swap changed (as the library's lined row in focus wears it)


def row_h(S):
    """A row holds its slots' touch space, and their plate clear of the row's own band (w.row_in: the band of
    plate.row and the library's air)."""
    return max(S.row_h, slot_h(S), S.small_h + 2 * w.row_in(S))


def slot(S, box, glyph, *, kind=None, state=None, focus=False, name='slot'):
    """One key slot: a small iron plate that is pressed to set the key, with the key's cap in its middle. The box is
    its touch space. glyph None: empty, the cap dimmed with a dash (G13)."""
    plate = box.centre(h=S.small_h)
    g = glyph if glyph is not None else DASH
    kind = kind or cap_kind(g)
    cw = cap_w(S, g, kind)
    cap = w.cap(S, Box(plate.cx - cw / 2, plate.y, cw, plate.h), g, kind=kind, slot=True, state='empty' if glyph is None else state,
                name=f'{name} cap {g if glyph is not None else "empty"}')
    return el(plate, name, role='small', part='button.small', state='iron', focus=focus, children=[cap])


def action_row(S, box, action, slots, *, marked=False, last=False):
    """One action: its name at the left, its slots at the right end. slots: a list of (glyph, kind, state, focus).
    The row is not a control; each slot is. marked: the row a swap changed (M23). A line in the well (`settings 5`,
    w.lined_well): no plate of its own, a thin gold line along its foot but under the last row."""
    name = K('menu.remap.' + action); sw = slot_w(S)
    inner = box.inset(w.row_side(S), 0)
    kids = []; x = inner.x1 - len(slots) * sw - (len(slots) - 1) * slot_gap(S)
    kids.append(text(S, Box(inner.x, box.y, x - S.pad - inner.x, box.h), name, 'label', align='left', lines=2, name=f'{name.text} name'))
    for i, (glyph, kind, state, focus) in enumerate(slots):
        kids.append(slot(S, Box(x + i * (sw + slot_gap(S)), box.y, sw, box.h).centre(h=slot_h(S)), glyph, kind=kind, state=state, focus=focus,
                         name=f'{name.text} slot {i + 1}'))
    if not last: kids.append(w.rect(Box(inner.x, box.y1 - 1, inner.w, 1), w.INK['rule_h'], name=f'{name.text} line'))
    return el(box, f'row {name.text}', role='read', part=ROW_PART if marked else None, state='selected' if marked else None, children=kids)


def heads(S, box, cols, list_w):
    """The heads over the slot columns (`Primary`, `Secondary`), fixed above the list."""
    sw = slot_w(S); x = box.x + list_w - w.row_side(S) - len(cols) * sw - (len(cols) - 1) * slot_gap(S)
    return [text(S, Box(x + i * (sw + slot_gap(S)), box.y, sw, box.h), K(k), 'section', align='center', name=f'head {K(k).text}')
            for i, k in enumerate(cols)]


def head_h(S, cols):
    return max(w.L(K(k), 'section').h(S, slot_w(S)) for k in cols)


def foot(S, room, legend_items, right, *, focus=False, told=None):
    """The foot of the view, fixed outside the list: the caps legend at the left, on the page's last line as on
    Settings (M25), and `RESET TO DEFAULTS` under the list's right edge (x = right). Returns (elements, the room above).
    P2C-88: the button's word is in capitals and keeps its size; the legend's words grow with Text size. Where the
    legend then does not hold on the button's line (the controller legend at Text size 150%) it keeps the page's
    last line to itself and the button stands on a line of its own over it."""
    reset = K('menu.remap.reset')
    bw = w.button_w(S, reset, 'second')             # its words between the plate's rivets (RULINGS-G2 G2R-5)
    lh = S.grown(S.cap_h, 'fine')
    beside = right - bw - S.pad - room.x
    ask = w.legend(S, Box(0, 0, 100000, lh), legend_items).b.w if legend_items else 0
    own = ask > beside + TOL
    if own:
        lb, room = room.cut_bottom(lh, S.gap)
        if told is not None:
            told.append(f'P2C-88: on the {S.name} at Text size {S.text_scale * 100:g}% the legend asks {ask:g} of width and the room beside '
                        f'`{reset.text}` is {beside:g}: the legend keeps the last line to itself and the button stands over it '
                        f'(the list gives {lh + S.gap:g} of its height).')
    strip, rest = room.cut_bottom(S.second_h, S.gap)
    out = [w.button(S, Box(right - bw, strip.y, bw, strip.h), reset, 'second', focus=focus)]
    if legend_items:
        out.append(w.legend(S, lb if own else Box(strip.x, strip.y1 - lh, beside, lh), legend_items))
    return out, rest


def legend_items(S, family=None):
    """Enter sets a slot and Esc goes back; with a controller, the family's own Confirm and Back caps."""
    if not S.shows_focus: return []
    if S.device == 'pad':
        f = FAMILY[family or 'xbox']
        return [(f['lb'], K('menu.remap.previous_tab'), 'cap.bumper'), (f['rb'], K('menu.remap.next_tab'), 'cap.bumper'),
                (f['south'], K('menu.common.confirm'), 'cap.round'), (f[BACK_BUTTON], K('menu.common.back'), 'cap.round')]
    return [('Enter', K('menu.common.confirm')), ('Esc', K('menu.common.back'))]


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID); scr.told = []
    pad_family = st.get('pad')
    capture = st.get('capture')                        # (action, slot index) while the prompt is up
    ring = S.shows_focus and not capture               # under a prompt the view shows no ring

    # 1. The ground and the panel, as Settings lays them (SHARED N8: the Settings panel form; the view opens from it).
    scr.add(w.placeholder(S, S.screen, 'ART OWED: the kept menu landscape', words=False), w.dim(S, 'menu'))
    title = K('menu.remap.title')
    # 2. The tall panel and its head (SHARED N8, S9): the word centred on the panel under the seal; Back in the head
    #    at its left, on the title's line. No wallet (rule WL). All the library's.
    pb = w.tall_panel_box(S, w.head_h(S, w.panel_head_w(S, w.tall_panel_box(S).w, back=True), title).over)
    P = scr.add(w.panel(S, pb, head=title, back=True, name='Remap panel'))
    body = P.inner
    focus = st.get('focus', None if pad_family else (ACTIONS[0], 0)) if ring else None
    # 3. The foot, outside the scroll (M23): `RESET TO DEFAULTS` at the right, the caps legend on its line at the left.
    ft, room = foot(S, body, legend_items(S, pad_family), body.x1, focus=focus == 'reset', told=scr.told)
    scr.add(ft)

    if pad_family:                                     # M26a: two tabs, and the controller's list
        tabs = [K('menu.remap.tab_keyboard'), K('menu.remap.tab_controller')]
        tb, room = room.cut_top(w.tabs_h(S, tabs, room.w), S.gap)
        scr.add(w.tabs(S, tb, tabs, 1, focus=1 if ring else None))
        # which family the caps are, and where it is set: read only
        shown = K('menu.settings.choice.' + pad_family)
        vb, room = room.cut_top(w.setting_row_h(S, K('menu.settings.gamepad_prompts.label'), room.w, 'value', shown=shown), S.gap)
        scr.add(w.value_row(S, vb, K('menu.settings.gamepad_prompts.label'), shown))
        actions = PAD_ACTIONS; cols = []
    else:
        actions = ACTIONS; cols = COLS
        hb, room = room.cut_top(head_h(S, cols), S.pad_s / 2)

    keys = dict(DEFAULT_KEYS); keys.update(st.get('keys') or {})
    marked = st.get('marked') or []
    n = len(actions); ns = 1 if pad_family else 2
    well = w.lined_well(S, room, name='action well')                 # `settings 5`: the rows are lines in one well, the bar inside it
    name_w = well.inner.w - 2 * S.scroll_w - 2 * w.row_side(S) - ns * slot_w(S) - (ns - 1) * slot_gap(S) - S.pad      # the least room a name gets
    rh = max(row_h(S), max(w.L(K('menu.remap.' + a), 'label', lines=2).h(S, name_w) for a in actions) + 2 * w.row_in(S))
    content_h = n * rh
    rings = bool(S.shows_focus)                        # a ring's room is kept round the rows where rings are drawn
    r = w.ring_reach(S) if rings else 0
    # P2C-147 (j) as completed by P2C-161 (d): at the list's rest position the row cut by the window's foot shows a
    # third of its height or more, or nothing of it, and there is never a bare band under the last whole row.
    # Where the cut as it falls shows less than a third: (1) the rows are lowered, by 6% at the most and never under
    # what their words, the slot's touch space and G2R-6's least round the slot (w.row_in) ask, so that the
    # cut row shows a third (it stays as the cue that the list goes on); (2) else the rows grow until whole rows
    # fill the window (these rows have no gap to grow). Rows stand on half points, so in (2) the window's foot
    # rises by what is left of that, under half a point a row.
    # P2C-193 (the lead, Dec 1, 9:34 and 10:57 PM MT; the library's stamp 23): the sliver rule is the window's. The
    # window fixes its foot (lst.settle()); where the foot rose, the well ends where the window ends and P2C-161 (d)
    # is counted once more in the room that remains, two turns at the most; where both still do not hold the sliver
    # rule governs and the line below says so. The tail and the end stop are read from the settled window.
    def lay_list(well, rh):
        """The list in that well with rows rh high, its window's foot fixed: (the list, the window's box, each row's
        box in the content's space, each row's element)."""
        lst = w.Scroll(S, well.inner, ring=rings, name='action list'); boxes = {}; made = {}
        for a, b in zip(actions, lst.rows(n, rh, gap=0)):
            if pad_family:
                btn = DEFAULT_PAD.get(a)
                slots = [(FAMILY[pad_family][btn] if btn else None, PAD_KIND[btn] if btn else 'key.square',
                          'listening' if capture == (a, 0) else None, False)]
            else:
                slots = []
                for i, g in enumerate(keys[a]):
                    waiting = capture == (a, i)
                    slots.append((g, None, 'listening' if waiting else None, bool(ring and focus == (a, i))))
            boxes[a] = b; made[a] = lst.add(action_row(S, b, a, slots, marked=a in marked, last=a == actions[-1]))
        return lst, lst.settle(), boxes, made

    def name_cut(lst, wn, well):
        """True where the window's foot, at the list's first place, falls through the letters of an action's name.
        The lead, Dec 2, 12:52 AM MT (S1; PROPOSAL of Project Planner): P2C-186 (b), whole or not at all, stays for a
        line of words on no plate; an action's name stands on no plate (a lined row in the well). The slot's cap
        stands on a plate, so the sliver rule (P2C-193 (aa), the window's) is its floor."""
        if lst.height() <= wn.h + TOL: return False
        # The lead, Dec 2, 2:57 AM MT (PROPOSAL of Project Planner, for P2C-194): the foot at rest never parts one label
        # between its lines either. So a name is read as one piece, from the top of its first line's ink to the foot of
        # its last line's: the foot stands over it or under it.
        for k in lst.kids:
            if 'box' not in k: continue
            name = dict(box=k['box'], children=[c for c in k.get('children', []) if str(c.get('name', '')).endswith(' name')])
            ink = w.ink_lines(S, [name], well.inner.y)
            if ink and min(a for a, m, f, _ in ink) + 0.005 < wn.h < max(f for a, m, f, _ in ink) - 0.005: return True
        return False

    room0, rh0, rose = room, rh, 0
    for turn in range(3):
        room = Box(room0.x, room0.y, room0.w, room0.h - rose); rh = rh0; content_h = n * rh; said = []
        if rose: well = w.lined_well(S, room, name='action well')
        win = well.inner.h - r                             # from the first row's top to the window's foot, at rest
        whole = int((win + TOL) // rh); shown = win - whole * rh
        if content_h + 2 * r > well.inner.h + TOL and whole and TOL < shown < rh / 3 - TOL:
            words_h = max(w.L(K('menu.remap.' + a), 'label', lines=2).h(S, name_w) for a in actions) + 2 * w.row_in(S)
            # P2C-193 (the lead's ruling of Dec 1, 7:42 PM MT): G2R-6's least round a slot (w.row_in) is part of what a
            # row's parts ask, so way (1) never lowers a row under it; where it cannot hold, the list takes way (2).
            least = max(words_h, slot_h(S), S.small_h + 2 * w.row_in(S), LOWER_MOST * rh)
            low = math.floor(2 * win / (whole + 1 / 3)) / 2
            if low >= least - TOL:
                said.append(f'P2C-161 (d) (1): on the {S.name} at Text size {S.text_scale * 100:g}% the row cut by the list\'s foot at '
                                f'rest would show {shown:g} of {rh:g}, under a third: every row is {low:g} high, {(1 - low / rh) * 100:.1f}% '
                                f'lower, and the cut row shows {win - whole * low:g} of {low:g}. The slot\'s plate stands '
                                f'{(low - S.small_h) / 2:g} from the row\'s edges, where w.row_in() asks {w.row_in(S):g}.')
                rh = low
            else:
                grown = math.floor(2 * win / whole) / 2; left = win - whole * grown
                said.append(f'P2C-161 (d) (2): on the {S.name} at Text size {S.text_scale * 100:g}% the row cut by the list\'s foot at '
                                f'rest would show {shown:g} of {rh:g}, under a third, and the rows cannot be lowered to show a third of it '
                                f'(they would be {low:g}, the least is {least:g}): every row ' + (f'grows to {grown:g}' if grown > rh + TOL else f'keeps its {rh:g}') + f' and {whole} whole rows fill '
                                f'the window' + (f'; the well\'s foot rises by the {left:g} left.' if left > TOL else '.'))
                rh = grown
                if left > TOL:
                    room = Box(room.x, room.y, room.w, room.h - left)
                    well = w.lined_well(S, room, name='action well')
            content_h = n * rh
        lst, wn, boxes, made = lay_list(well, rh)
        # S1 (above, name_cut): where the foot at rest would cut an action's name, the two ways of P2C-161 (d) are
        # counted for the name: (1) the rows are lowered, by 6% at the most and never under their least, until the cut
        # row shows its name whole or nothing of it, a third of the row or more, and no sliver; (2) else the rows grow
        # until whole rows fill the window.
        if lst.rise <= TOL and name_cut(lst, wn, well):
            words_h = max(w.L(K('menu.remap.' + a), 'label', lines=2).h(S, name_w) for a in actions) + 2 * w.row_in(S)
            least = max(words_h, slot_h(S), S.small_h + 2 * w.row_in(S), LOWER_MOST * rh0)
            win = wn.h - r; was = win - int((win + TOL) // rh) * rh; got = None; x = rh - 0.5
            while x >= least - TOL:
                t = lay_list(well, x); sh = win - int((win + TOL) // x) * x
                if t[0].rise <= TOL and not name_cut(t[0], t[1], well) and not TOL < sh < x / 3 - TOL: got = (x, sh, t); break
                x -= 0.5
            if got:
                said.append(f'P2C-186 (b) with P2C-161 (d) (1): on the {S.name} at Text size {S.text_scale * 100:g}% the list\'s foot at rest '
                            f'would cut the name of the row it cuts (the row would show {was:g} of {rh:g}; a name stands on no plate): '
                            f'every row is {got[0]:g} high, {(1 - got[0] / rh0) * 100:.1f}% lower, and the cut row shows {got[1]:g} of '
                            f'{got[0]:g}, its name ' + ('whole' if got[1] > got[0] / 2 else 'not at all') + '.')
                rh = got[0]; lst, wn, boxes, made = got[2]
            else:
                whole = int((win + TOL) // rh0); grown = math.floor(2 * win / whole) / 2; left = win - whole * grown
                said.append(f'P2C-186 (b) with P2C-161 (d) (2): on the {S.name} at Text size {S.text_scale * 100:g}% the list\'s foot at rest '
                            f'would cut the name of the row it cuts (the row would show {was:g} of {rh:g}; a name stands on no plate) and '
                            f'no row height down to the rows\' least, {least:g}, shows it whole or not at all: every row grows to {grown:g} and {whole} whole '
                            f'rows fill the window' + (f'; the well\'s foot rises by the {left:g} left.' if left > TOL else '.'))
                rh = grown
                if left > TOL:
                    room = Box(room.x, room.y, room.w, room.h - left)
                    well = w.lined_well(S, room, name='action well')
                lst, wn, boxes, made = lay_list(well, rh)
                if name_cut(lst, wn, well): said.append(f'NAME CUT: on the {S.name} at Text size {S.text_scale * 100:g}% the foot still cuts a name; to cure.')
            content_h = n * rh
        if lst.rise <= TOL: break
        if turn == 2:
            said.append(f'P2C-193: on the {S.name} at Text size {S.text_scale * 100:g}% the window\'s foot rose by {lst.rise:g} after two '
                        f'counts of P2C-161 (d): the sliver rule governs, and the row cut by the foot shows what is left to it.')
            break
        rose += lst.rise
    scr.told += said
    # P2C-186 (b): at a window's top the cut falls in a plate's padding or between two rows, never through letters.
    # The list's end stop is the one rest position where its top cuts a row. Where whole rows fill the window (way
    # (2) above) that cut falls between two rows by itself. Where a list is left as it falls (its cut row shows a
    # third or more), the end stop's top would hide more of a row than the padding over its slot and its words, and
    # the content ends with a tail (P2C-193, the list's end: allowed at the end stop only, less than a row high):
    # the window's top then falls between two rows, and the band under the last row says the list has ended.
    tail = 0
    if content_h + 2 * r > wn.h + TOL:
        hid = (content_h + r - wn.h) % rh          # what the window's top would hide of a row at the end stop
        words = max(w.L(K('menu.remap.' + a), 'label', lines=2).h(S, name_w) for a in actions)
        clear = (rh - max(S.small_h, words)) / 2           # the padding over the slot and over the words
        if hid > clear + TOL and rh - hid > TOL:
            tail = r05(rh - hid)
            scr.told.append(f'P2C-186 (b): on the {S.name} at Text size {S.text_scale * 100:g}% the window\'s top at the list\'s end stop '
                            f'would hide {hid:g} of a row\'s {rh:g}, more than the {clear:g} of padding over its slot: the content ends '
                            f'with a tail of {tail:g}, so the top falls between two rows there and {tail + r:g} of bare well stand under '
                            f'the last row at the end stop only.')
    if tail: lst.tail(tail)
    most = max(0, lst.height() - wn.h)
    lst.offset = most if st.get('scroll') == 'end' else 0
    # P2C-193 (ad): where a moment opens on a focused or chosen row, the list takes the shortest move from where it
    # stood to a place at which that row is whole in view with what is drawn about it (the library's lst.place()).
    # The row in hand: the row of the slot in focus, or of the slot that waits under the capture prompt.
    hand = capture[0] if capture else focus[0] if isinstance(focus, tuple) else None
    if hand in boxes:
        at = lst.offset; lst.place(boxes[hand])
        if abs(lst.offset - at) > TOL:
            scr.told.append(f'P2C-193 (ad): on the {S.name} at Text size {S.text_scale * 100:g}% the row in hand '
                            f'(`{w.words(K("menu.remap." + hand)).text}`) did not stand whole in view with the room of what is drawn about it: '
                            f'the list stands at {lst.offset:g} (lst.place()).')
    # PROPOSAL of the Saves writer (round 3 read, Dec 2; asked of the lead): after a swap the two rows it changed are
    # both whole in view, by the shortest move from where the list stood, so the player sees at once which other key
    # moved (seen on `out/remap_keys/swap_computer.webp`, round 3: `Banish` marked under the foot, out of view).
    # Where the two do not fit one window, the row in hand stands as (ad) places it.
    got = [a for a in actions if a in marked and a in boxes]
    if len(got) > 1:
        top, end = min(boxes[a].y for a in got), max(boxes[a].y1 for a in got)
        reach = max(w.drawn_reach(S, made[a]) for a in got)
        if end - top <= wn.h + TOL:
            at = lst.offset; lst.place(Box(boxes[got[0]].x, top, boxes[got[0]].w, end - top), reach=reach, keep=[])
            if abs(lst.offset - at) > TOL:
                scr.told.append(f'Swap: on the {S.name} at Text size {S.text_scale * 100:g}% the two rows the swap changed ('
                                + ', '.join(f'`{w.words(K("menu.remap." + a)).text}`' for a in got) + f') were not both whole in '
                                f'view: the list stands at {lst.offset:g}, the least move that shows both (lst.place()).')
        else:
            scr.told.append(f'Swap: on the {S.name} at Text size {S.text_scale * 100:g}% the two rows the swap changed take {end - top:g} '
                            f'and the window is {wn.h:g} high: the row in hand stands whole, the other where it falls.')
    scr.add(well)
    if cols: scr.add(heads(S, Box(well.inner.x + r, hb.y, well.inner.w - r, hb.h), cols, lst.content.w))
    scr.add(lst)

    if capture:
        a, i = capture
        # P2C-61 (e): the heading is laid for the widest action name (`Turn Plinth Right`), not only for the action the
        # fixture shows: among= gives the library every action's name, so the prompt takes one width and its heading
        # one size whichever slot waits. With a controller the list has one slot a row, so no slot is named, and the
        # line is `menu.remap.capture_pad` in the box of `menu.remap.capture`.
        if pad_family: lines = [K('menu.remap.capture_pad')]
        else: lines = [K('menu.remap.primary' if i == 0 else 'menu.remap.secondary'), K('menu.remap.capture')]
        names = [K('menu.remap.' + x) for x in ACTIONS]
        # The lead, Dec 1, 9:12 PM MT (PROPOSAL of Project Planner, for the library's stamp 23): a prompt's seal never
        # lies in part on the seal of the panel under it, and a prompt never cuts the words of the button that opened it: here
        # the slot that waits. The library does both where it is given the view under the prompt and the opener's name.
        over = dict(under=list(scr.elements), opener=f'{w.words(K("menu.remap." + a)).text} slot {i + 1}')
        pr = scr.add(chrome.prompt(S, K('menu.remap.' + a), lines, None, K('menu.common.cancel'), ring=False, among=names, name='capture prompt', **over))
        room = _find(pr, 'capture prompt')['box'][2] - 2 * S.panel_in
        H = [w.head_h(S, room, x, word2=True, among=names) for x in names]
        wide = max(names, key=lambda x: width_of(S, x, 'display2', 'title'))
        scr.told.append(f'P2C-61 (e): the capture heading\'s room is {room:g} wide at `display2` {H[0].size:g}; every one of the '
                        f'{len(names)} action names takes {max(h.lines for h in H)} line there; the widest, `{w.words(wide).text}`, '
                        f'asks {width_of(S, wide, "display2", "title"):g}.')
        scr.propose('The capture prompt is headed by the action being set, then the slot (`Primary` or `Secondary`), then the line, and '
                    'CANCEL shows no ring. Why: the prompt covers the row, so it must say which key is being set; while it waits every '
                    'key is the answer, so a ring would promise that Enter cancels.')

    scr.propose('Every slot is as wide as the widest key name (`PageDown`) or its column\'s head asks. Why: equal slots keep the two '
                'columns straight under their heads.')
    scr.propose('An arrow key shows its own mark on a square cap; `menu.glyph.arrows` is not drawn on this view. Why: a slot holds '
                'one key, and the hardware prints an arrow, not a word.')
    scr.propose('`RESET TO DEFAULTS` stands at the foot under the list\'s right edge, on the legend\'s line. Why: it is apart from the slots, so '
                'it is not pressed by mistake, and the list keeps the height.')
    scr.propose('The legend reads Enter CONFIRM and Esc BACK. Why: the slots look like keys, not buttons; the legend says that Enter '
                'sets one. LR-K5 (5) asks only for the Back key.')
    if marked:
        scr.propose('A swapped row is marked with the row plate\'s selected state (the gold line), and nothing else. Why: the plan '
                    'gives the swap no words; the two gold rows are seen at once in a list of iron ones.')
    if pad_family:
        scr.propose('The Controller tab (M26a, which Brandon can cut) opens with a read-only row, `Button prompts` and the family, above '
                    'its list. Why: it says why the caps look as they do; the setting itself stays in Settings, Controls.')
        scr.propose('PlayStation\'s four face buttons show their shapes, not the words Cross, Circle, Square, Triangle. Why: the caps '
                    'show what the hardware prints (GAME-PLAN-text.md line 651), and a word does not fit a round cap.')
    lay = scr.layout()
    notes = [FX_LABEL + ' (rule FX): the second keys are a player\'s own, not a checked save\'s.'] if st.get('fixture') else []
    notes += scr.told
    if notes: lay['notes'] = notes
    return lay
