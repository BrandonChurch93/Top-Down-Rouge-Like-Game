"""dk.widgets: every control and plate of the kit as a function that returns an element.

Each function takes the shape S and a Box, and returns one El (dk.el) to hand to Screen.add(). Rules that hold for
all of them:

- Words are K(key), N(name id) or F(text, what). A plain string is read as a key.
- Sizes are the named values of S. A box under the named size stops with a LayoutError.
- For a control drawn smaller than its touch space (small button, chip, Close) the box you give IS the touch
  space (S.tap high or more); the plate is drawn centred in it. So two of them can never be laid too close.
- For a plate as wide as its words (pill, badge, chip) the box is the room; the plate is set in it by `align`.
- The El remembers boxes for you, in the space of the box you gave: .b (what was drawn), .inner (room inside).

Part ids are the kit's (kit/kit_parts.json). Colours of the few shapes drawn by code are in INK (PROPOSAL).
"""
import math
from .box import Box, r05, union
from . import measure
from .el import _measure_style as _ms, _role_style as _rs
from .el import (icon_w, El, K, N, F, num, words, Words, LayoutError, el, nest, text, part, picture, rect, ellipse, ring, line,
                 group, icon_id, need, tap_h, fits, width_of, lines_of, style_for, TOL)

INK = {  # PROPOSAL: the colours of shapes drawn by code. Rules: MEASURED by the pilot on the painted Pause.
 'rule_v': 'linear-gradient(#0000,#b58a2e,#0000)',
 'rule_h': 'linear-gradient(90deg,#0000,#8b6a25 15%,#8b6a25 85%,#0000)',
 'stick_dark': 'rgba(12,9,6,.35)', 'stick_cream': 'rgba(244,236,216,.65)', 'stick_in': 'rgba(0,0,0,.10)',     # LR-K8 (1)
 'knob': 'rgba(34,30,26,.75)', 'knob_rim': 'rgba(244,236,216,.9)',                                              # LR-K8 (2)
 'placeholder': 'rgba(120,40,160,.35)',
}


class L:
    """One line of words inside a card or a row: L(K('menu.store.owned'), role='small', tone='gold', icon='coin')."""
    def __init__(self, w, role='small', tone=None, icon=None, lines=1, style=None):
        self.w, self.role, self.tone, self.icon, self.lines, self.style = words(w), role, tone, icon, lines, style

    def width(self, S):
        return math.ceil(width_of(S, self.w, self.role, self.style)) + (icon_w(self.icon, self.icon_h(S)) + S.pad_s / 2 if self.icon else 0) + 2

    def icon_h(self, S): return r05(S.drawn(self.role) * 0.95)

    def cap(self, S):
        """The most lines it may take: `lines`, and more at a larger text size (T1 (2): a line wraps; no ellipsis)."""
        return math.ceil(self.lines * S.text_scale) if S.scales(self.role) else self.lines

    def room(self, S, width): return width - (icon_w(self.icon, self.icon_h(S)) + S.pad_s / 2 if self.icon else 0)

    def n(self, S, width):
        return max(1, min(self.cap(S), lines_of(S, self.w, self.role, self.room(S, width), self.style)))

    def word_fits(self, S, width):
        """False when one word alone is wider than the room: wrapping cannot help, the box must be wider."""
        return measure.widest(self.w.text, _ms(self.style or _rs(self.role)), S.drawn(self.role), 1) <= self.room(S, width) + 1 / 64

    def h(self, S, width): return S.line_h(self.role, self.n(S, width))

    def make(self, S, box, on='dark', align='left', name=None):
        n = self.n(S, box.w)
        if self.icon and align == 'center':
            # the icon stands beside its words, not at the box's edge: the box is drawn as wide as icon and words
            # are, centred in the room, and the words start at its left
            st = _ms(self.style or (_rs(self.role) if self.tone is None else style_for(self.role, on, self.tone)))
            tw = measure.widest(self.w.text, st, S.drawn(self.role), self.room(S, box.w))
            box = box.centre(w=min(box.w, r05(math.ceil(tw) + 2 + box.w - self.room(S, box.w) + 0.249))); align = 'left'
        return text(S, box, self.w, self.role, on=on, tone=self.tone, style=self.style, align=align, lines=max(self.lines, n),
                    icon=icon_id(self.icon), icon_h=self.icon_h(S) if self.icon else None, gap=r05(S.pad_s / 2) if self.icon else None, name=name)


def _line(x, default_role='small', **kw):
    if x is None: return None
    return x if isinstance(x, L) else L(x, default_role, **kw)


def lines(S, box, items, *, align='left', valign='center', on='dark', name='lines'):
    """Lines of words one under the other as one block in a box: a name with its status under it, a heading with a
    note. items: L(...) or words (a plain one is `small`). Each line takes the height its words need."""
    ls = [_line(x) for x in items if x is not None]
    rows = [(ln.h(S, box.w), lambda b, ln=ln, i=i: ln.make(S, b, on=on, align=align, name=f'{name} {i + 1}')) for i, ln in enumerate(ls)]
    if sum(h for h, _ in rows) > box.h + 0.5:
        raise LayoutError(f'{name}: the lines need {sum(h for h, _ in rows):g} pt and the box is {box.h:g} pt high')
    return _stack(S, box, rows, valign=valign)


def _states(*xs):
    out = []
    for x in xs:
        if not x: continue
        out += list(x) if isinstance(x, (list, tuple)) else [x]
    return None if not out else out[0] if len(out) == 1 else out


def _stack(S, box, rows, valign='center', gap=0):
    """Lay (height, maker) rows down a box as one block; maker(box) -> El."""
    rows = [r for r in rows if r]
    total = sum(h for h, _ in rows) + gap * (len(rows) - 1)
    y = box.y + (0 if valign == 'top' else (box.h - total) if valign == 'bottom' else (box.h - total) / 2)
    out = []
    for h, mk in rows:
        out.append(mk(Box(box.x, y, box.w, h))); y += h + gap
    return out


# ------------------------------------------------------------------ backdrop and layers
def backdrop(S, art=None, floor='floor.iron', darken=None):
    """What lies behind everything, to the picture's edge. art: a picture path (the field under a run's panels);
    else a floor part (menus)."""
    if art: return picture(S.screen, art, name='backdrop (painted art)', bleed=True, darken=darken)
    return part(S.screen, floor, name='backdrop', bleed=True)


def dim(S):
    """The dim layer of LR-K2 (4): black 60% and a blur over all drawn before it."""
    return el(S.screen, 'dim layer', dim=True, bleed=True)


# ------------------------------------------------------------------ buttons
_BTN = {  # kind: role, part, label style, type role, named height, named least width
 'main':   ('primary', 'button.gold', 'button_on_gold', 'button', 'main_h', 'main_min_w'),
 'second': ('secondary', 'button.iron', 'button_on_iron', 'button2', 'second_h', None),
 'danger': ('secondary', 'button.danger', 'button_on_danger', 'button2', 'second_h', None),
 'warn':   ('secondary', 'button.warn', 'button_on_warn', 'button2', 'second_h', None),     # kit order 2: Restart, End the run
 'small':  ('small', 'button.small', 'button_on_iron', 'button_s', 'small_h', 'small_min_w'),
}


def button(S, box, w, kind='main', *, icon=None, state=None, focus=False, gold=False, name=None, source=None):
    """A worded button. kind: main (gold, one per view), second (iron), danger, small (iron, or gold=True).
    main, second, danger: the box is the plate. small: the box is the touch space, S.tap high or more."""
    if kind not in _BTN: raise LayoutError(f'button kind must be one of {list(_BTN)}, not {kind!r}')
    w = words(w); role, pid, style, trole, hn, wn = _BTN[kind]
    plate = box
    if kind == 'small':
        need(S, box, f'small button "{w.text}" (the box is its touch space)', h=tap_h(S, S.small_h), w=S.small_min_w)
        plate = box.centre(h=S.small_h); state = _states('gold' if gold else 'iron', state)
        if gold: style = 'button_on_gold'
    else:
        need(S, box, f'{kind} button "{w.text}"', h=getattr(S, hn), w=getattr(S, wn) if wn else None)
    ih = r05(plate.h / 2) if icon else None
    e = el(plate, name or w.text, role=role, part=pid, state=_states(state), focus=focus, style=style, **S.type(trole),
           icon=icon_id(icon), icon_h=ih, source=source)
    w.put(e)
    room = plate.w - 2 * S.pad_s - ((icon_w(icon, ih) + S.pad_s) if icon else 0)
    if not fits(S, w, trole, style, room, plate.h):
        e.warn = f'label "{w.text}" at {S.drawn(trole):g} pt does not fit its {kind} button ({room:g} pt of room)'
    return e


def icon_box(S, box, icon, *, state=None, focus=False, name=None):
    """An icon box: gear, Back. Drawn S.iconbox square (LR-K3 (5))."""
    need(S, box, f'icon box "{icon}"', square=S.iconbox)
    return el(box, name or icon, role='iconbox', part='button.iconbox', icon=icon_id(icon), icon_h=r05(box.h / 2),
              state=_states(state), focus=focus)


def back(S, box): return icon_box(S, box, 'back', name='Back')          # LR-K5 (1): an arrow, no word


def pause_box(S, dimmed=False):
    """The Pause box, at the one place its shape gives it (LR-K4)."""
    return el(S.pause_box, 'Pause', role='pause', part='button.iconbox', icon='icon.pause', icon_h=r05(S.pause_box.h / 2),
              state='dimmed' if dimmed else None)


def icon_control(S, box, icon, *, state=None, focus=False, name=None):
    """A small icon control: Close, info. Drawn S.icon square; the box is its touch space (S.tap square or more)."""
    need(S, box, f'icon control "{icon}" (the box is its touch space)', square=tap_h(S, S.icon))
    plate = box.centre(S.icon, S.icon)
    return el(plate, name or icon, role='icon', part='button.iconbox', icon=icon_id(icon), icon_h=r05(plate.h / 2),
              state=_states(state), focus=focus)


def close(S, box): return icon_control(S, box, 'close', name='Close')   # LR-K5 (2): an X, no word


# ------------------------------------------------------------------ tabs and chips
TAB_SELECTED = ('tab', 'selected')      # the selected tab's part and state. RULINGS-5 L15 (2): its plate has no rivets; the
                                        # tool draws it so (a stand-in until the kit's piece lands). One place for the name.
TAB_SMALLER = (14, 13)                  # RULINGS-5 L15 (3)(c): the sizes a whole row's labels may step down to, in pt
_TAB_STYLES = ('tab_selected', 'tab_unselected')


def _tab_size(S, pt=None):
    """A tab label's size on this shape: the role's (15 pt), or a step of TAB_SMALLER as this shape draws it."""
    return S.type_size('tab') if pt is None else S.pt(pt)


def _tab_w(S, w, size):
    """A tab label's width on one line: the wider of its two states, so that selecting a tab never changes its
    width or moves its label (RULINGS-5 L15 (4))."""
    return max(measure.width(w.text, st, size) for st in _TAB_STYLES)


def _tab_word(S, w, size):
    return max(measure.widest(w.text, st, size, 1) for st in _TAB_STYLES)


def _tab_fits(S, w, inner, size, lines=2):
    return all(measure.lines(w.text, st, size, inner) <= lines for st in _TAB_STYLES) and _tab_word(S, w, size) <= inner + TOL


def _tab_need(S, w, lines, size):
    """The least inner width a tab's label needs on that many lines."""
    one = _tab_w(S, w, size)
    if lines == 1: return one
    lo = _tab_word(S, w, size)
    if _tab_fits(S, w, lo + 0.01, size, lines): return lo
    hi = one
    for _ in range(12):
        mid = (lo + hi) / 2
        if _tab_fits(S, w, mid, size, lines): hi = mid
        else: lo = mid
    return hi


def _tab_padded(S, box, items, size):
    """Each tab its label plus the same padding (S.tab_pad or more), none under S.tab_min_w, the row filling its
    box. Returns (cells, padding) or None."""
    n = len(items); room = box.w - S.gap * (n - 1)
    for lines in (1, 2):
        needs = [_tab_need(S, w, lines, size) for w in items]
        width = lambda p: sum(max(S.tab_min_w, nd + 2 * p) for nd in needs)
        if width(S.tab_pad) > room + TOL: continue
        lo, hi = S.tab_pad, room
        for _ in range(40):
            mid = (lo + hi) / 2
            if width(mid) > room: hi = mid
            else: lo = mid
        ws = [max(S.tab_min_w, nd + 2 * lo) for nd in needs]
        cells = []; x = box.x
        for i, cw in enumerate(ws):
            x1 = box.x1 if i == n - 1 else r05(x + cw)
            cells.append(Box(x, box.y, x1 - x, S.tab_h)); x = x1 + S.gap
        return cells, lo
    return None


def _tab_plan(S, box, items, layout):
    """RULINGS-5 L15 (3), in its order; the first that gives every label S.tab_pad (16 pt) at each side wins:
    (a) one row, equal widths, 15 pt; (b) one row, each tab its label plus the same padding, 15 pt, none under
    S.tab_min_w, the row filling its box; (c) as (b) with every label of the row at 14 pt, then 13 pt; (d) rows of
    fewer tabs at 15 pt, each row filling the width with equal tabs (five are three over two).
    layout='rail': one under the other. Returns (cells, size, step, sentence)."""
    n = len(items); s15 = _tab_size(S)
    if layout not in ('auto', 'rail'):
        raise LayoutError(f'tab layout is "auto" or "rail", not {layout!r}: the order of RULINGS-5 L15 (3) picks row or grid, not the module')
    if layout == 'rail':
        if box.w < S.tab_min_w - TOL or not all(_tab_fits(S, w, box.w - 2 * S.tab_pad, s15) for w in items):
            raise LayoutError(f'a rail of {box.w:g} pt does not hold its labels with {S.tab_pad:g} pt at each side: give the rail more width')
        return box.grid(1, cell_h=S.tab_h, gap=S.gap, n=n), s15, 'rail', 'a rail: one tab under the other'
    room = box.w - S.gap * (n - 1); eq = room / n
    if eq >= S.tab_min_w - TOL:
        if all(_tab_fits(S, w, eq - 2 * S.tab_pad, s15) for w in items):
            return [Box(c.x, c.y, c.w, S.tab_h) for c in box.across(n, S.gap)], s15, 'a', f'step (a): one row, equal widths, {eq:.1f} each'
        for pt in (None,) + TAB_SMALLER:
            size = _tab_size(S, pt); got = _tab_padded(S, box, items, size)
            if got:
                step = 'b' if pt is None else 'c'
                return got[0], size, step, (f'step ({step}): one row, each tab its label plus {got[1]:.1f} at each side'
                                            + (f', every label at {pt} pt' if pt else ''))
    for rows in range(2, n + 1):                    # (d) fewer across: the first rows take the odd tab (three over two)
        per = [n // rows + (1 if r < n % rows else 0) for r in range(rows)]
        cells = []; ok = True; y = box.y
        for k in per:
            cw = (box.w - S.gap * (k - 1)) / k
            row_items = items[len(cells):len(cells) + k]
            ok = ok and cw >= S.tab_min_w - TOL and all(_tab_fits(S, w, cw - 2 * S.tab_pad, s15) for w in row_items)
            cells += [Box(c.x, y, c.w, S.tab_h) for c in Box(box.x, y, box.w, S.tab_h).across(k, S.gap)]; y += S.tab_h + S.gap
        if ok: return cells, s15, 'd', f'step (d): {rows} rows of ' + ', '.join(str(k) for k in per) + ' tabs, each row filling the width'
    raise LayoutError(f'{n} tabs cannot be laid in {box.w:g} pt with {S.tab_pad:g} pt at each side of each label, by any step of '
                      f'RULINGS-5 L15 (3): give the tabs a wider box, and report the labels to the lead')


def tabs_h(S, items, width, layout='auto'):
    """The height a tab group needs in that width: S.tab_h for each row of tabs."""
    return union(_tab_plan(S, Box(0, 0, width, 0), [words(i) for i in items], layout)[0]).h


def tabs(S, box, items, selected=0, *, layout='auto', focus=None, locked=(), name='tabs'):
    """A tab group (LR-K7). items: the tabs' words. Every tab is in view and S.tab_h high; no row of tabs scrolls
    sideways. A label stands S.tab_pad (16 pt) or more from its plate's left and right edges in both states, on one
    or two lines, and does not grow with the Text size setting. The widget lays the tabs itself, by the first step
    of RULINGS-5 L15 (3) that gives every label that room; a module does not pick:
      (a) one row, equal widths, 15 pt;
      (b) one row, each tab its label plus the same padding, none under S.tab_min_w, the row filling its box;
      (c) as (b) with every label of the row at 14 pt, then 13 pt (the Codex on the upright phone: 13 pt);
      (d) rows of fewer tabs at 15 pt, each row filling the width (six are three by two; five are three over two).
    layout='rail' is the one choice left to a module: one tab under the other, where the plan gives a shape a rail.
    Selecting a tab never changes its width or moves its label. Cut the box with tabs_h(). .cells are the tabs'
    boxes; .step is the step taken, and it is written into the measures file."""
    items = [words(i) for i in items]
    cells, size, step, said = _tab_plan(S, box, items, layout)
    if union(cells).h > box.h + TOL:
        raise LayoutError(f'the tab group needs {union(cells).h:g} pt of height and its box has {box.h:g}: cut the box with tabs_h()')
    kids = []
    for i, (w, c) in enumerate(zip(items, cells)):
        sel = i == selected
        e = el(c, f'tab {w.text}', role='tab', part=TAB_SELECTED[0] if sel else 'tab',
               state=_states(TAB_SELECTED[1] if sel else 'unselected', 'locked' if i in locked else None),
               focus=(focus == i), style='tab_selected' if sel else 'tab_unselected', lines=2, pad=S.tab_pad, size=size, scales=False)
        w.put(e); kids.append(e)
    kids[0]['note'] = f'tabs laid by RULINGS-5 L15 (3), {said}; labels {size:g} {"px" if S.name == "computer" else "pt"}'
    g = group(union(cells), kids, name); g.cells = cells; g.step = step; g.size = size
    return g


def chip_w(S, w): return max(S.chip_min_w, math.ceil(width_of(S, w, 'chip')) + 2 * S.pad)


def _chip_cells(S, items, width):
    """Chips flow left to right and onto a new row when the row is full (T1 (2): a line wraps; nothing scrolls sideways)."""
    ch = S.grown(S.chip_h, 'chip'); rh = tap_h(S, ch)
    x = 0; y = 0; cells = []
    for w in items:
        cw = chip_w(S, w)
        if cw > width + TOL: raise LayoutError(f'chip "{w.text}" is {cw:g} pt wide and its row {width:g}')
        if x and x + cw > width + TOL: x = 0; y += rh + S.gap          # S.gap between the rows' touch rectangles
        cells.append(Box(x, y + (rh - ch) / 2, cw, ch)); x += cw + S.gap
    return cells, y + rh


def chips_h(S, items, width):
    """The height a group of chips needs in that width: one row of touch space (S.tap), or more rows when they wrap."""
    return _chip_cells(S, [words(i) for i in items], width)[1]


def chips(S, box, items, selected=0, *, focus=None, name='chips'):
    """Chips (filters, sub-tabs), each as wide as its word. The box is the group's touch space: cut it with
    chips_h(). They start at the left and take a new row when the row is full; a chip's word grows with the
    Text size (PROPOSAL: it is set in mixed case)."""
    items = [words(i) for i in items]
    cells, h = _chip_cells(S, items, box.w)
    need(S, box, 'chips (the box is their touch space: cut it with chips_h())', h=h)
    cells = [Box(box.x + c.x, box.y + c.y, c.w, c.h) for c in cells]; kids = []
    for i, (w, c) in enumerate(zip(items, cells)):
        sel = i == selected
        e = el(c, f'chip {w.text}', role='chip', part='chip', state='selected' if sel else 'unselected', focus=(focus == i),
               style='tab_selected' if sel else 'tab_unselected', **S.type('chip'))
        w.put(e); kids.append(e)
    g = group(union(cells), kids, name); g.cells = cells
    return g


# ------------------------------------------------------------------ setting rows
# RULINGS-3 F8: which control a setting takes. On and off: toggle_row. A range with a step: slider_row. A choice
# among listed values: stepper_row. A row that opens its own view (Remap keys), or a value with no control
# (Language while there is one language): value_row.
SETTING_KINDS = ('toggle', 'slider', 'stepper', 'value')


def _ctl_w(S, kind, width, shown=None):
    """The width a setting's control takes at the row's right end."""
    if kind == 'toggle':
        ww = math.ceil(max(width_of(S, K('menu.settings.choice.on'), 'label'), width_of(S, K('menu.settings.choice.off'), 'label'))) + 2
        return S.toggle_w + S.pad_s + ww
    if kind == 'slider':
        nw = math.ceil(max(width_of(S, shown, 'count') if shown is not None else 0, width_of(S, Words('free', '100%'), 'count'))) + 2
        return r05(min(S.pt(240), width * 0.42)) + S.pad + nw
    if kind == 'stepper':
        return r05(max(S.stepper_min_w, min(S.stepper_max_w, width * 0.5)))
    if kind == 'value':
        return 0 if shown is None else min(math.ceil(width_of(S, shown, 'label')) + 2, r05((width - 2 * S.pad) * 0.5))
    raise LayoutError(f'a setting row is one of {SETTING_KINDS}, not {kind!r}')


def _ctl_h(S, kind):
    return {'toggle': max(S.toggle_h, S.touch), 'slider': S.slider_touch_h if S.is_touch else S.knob,
            'stepper': tap_h(S, S.stepper_h), 'value': S.line_h('label')}[kind]


def _row_plan(S, width, label, help, kind, shown=None):
    """How a setting row is laid in that width (RULINGS-3 T1 (2)): label and control side by side while the label
    takes two lines or fewer; else stacked, the label over the control; the row is as high as that needs.
    Returns (stacked, control width, label lines, help height, row height)."""
    label = words(label); iw = width - 2 * S.pad; cw = _ctl_w(S, kind, width, shown)
    room = iw - cw - (S.pad if cw else 0)
    n = lines_of(S, label, 'label', room) if room > 0 else 99
    stacked = n > 2 and cw > 0
    if stacked: room = iw; n = min(3, lines_of(S, label, 'label', room))
    hh = L(help, 'fine', lines=3).h(S, room) if help is not None else 0
    words_h = S.line_h('label', min(n, 3)) + hh
    h = words_h + 2 * S.pad_s + ((S.pad_s / 2 + _ctl_h(S, kind)) if stacked else 0)
    return stacked, cw, min(n, 3), hh, max(S.row_h, _ctl_h(S, kind) + (0 if S.is_touch else S.pad_s), r05(h + 0.249))


def setting_row_h(S, label, width, kind='toggle', *, shown=None, help=None):
    """The height a setting row needs in that width: S.row_h, or more when its words need more (a help line, a
    larger text size, a label that goes over its control). Cut the row's box with it."""
    return _row_plan(S, width, label, help, kind, None if shown is None else words(shown))[4]


def _row(S, box, label, help, tapped, kind, shown, state, focus, name):
    label = words(label)
    stacked, cw, n, hh, h = _row_plan(S, box.w, label, help, kind, shown)
    need(S, box, f'row "{label.text}" (cut its box with setting_row_h())', h=h)
    inner = box.inset(S.pad, 0)
    if stacked:
        top = S.line_h('label', n) + hh; ch = _ctl_h(S, kind)
        blk = inner.centre(h=top + S.pad_s / 2 + ch)
        wbox = blk.top(top); ctl = blk.bottom(ch).right(cw)
    else:
        wbox = inner.left(inner.w - cw - (S.pad if cw else 0)); ctl = inner.right(cw)
    rows = [(S.line_h('label', n), lambda b: text(S, b, label, 'label', align='left', lines=n, name=f'{label.text} label'))]
    if help is not None:
        hl = L(help, 'fine', tone='dim', lines=3)
        rows.append((hh, lambda b: hl.make(S, b, name=f'{label.text} help')))
    r = el(box, name or f'row {label.text}', role='row' if tapped else 'read', part='plate.row', state=_states(state), focus=focus,
           children=_stack(S, wbox, rows))
    r.inner = ctl; r.stacked = stacked
    return r


def toggle_row(S, box, label, on, *, help=None, state=None, focus=False, name=None):
    """A setting that is on or off: label, the word On or Off, the pill (LR-K3 (1), LR-K2 (5)). The whole row is tapped."""
    r = _row(S, box, label, help, True, 'toggle', None, state, focus, name)
    c = r.inner; ww = c.w - S.toggle_w - S.pad_s
    pill = Box(c.x1 - S.toggle_w, c.cy - S.toggle_h / 2, S.toggle_w, S.toggle_h)
    nest(r, [text(S, Box(c.x, c.y, ww, c.h), K('menu.settings.choice.on') if on else K('menu.settings.choice.off'), 'label', align='right',
                  name=f'{words(label).text} word'),
             el(pill, f'{words(label).text} toggle', role='toggle', on=bool(on), state=_states(state))])
    return r


def slider_row(S, box, label, value, shown, *, help=None, state=None, focus=False, name=None):
    """A setting on a range with a step: label, groove with knob, the value in numbers at the end (LR-K3 (2)).
    value: 0 to 1. shown: the number's words, e.g. F('70%', 'Music volume'). The slider is the control; the row is not tapped."""
    shown = words(shown)
    r = _row(S, box, label, help, False, 'slider', shown, state, focus, name)
    c = r.inner; length = r05(min(S.pt(240), box.w * 0.42)); nw = c.w - length - S.pad
    sh = S.slider_touch_h if S.is_touch else S.knob
    nest(r, [el(Box(c.x, c.cy - sh / 2, length, sh), f'{words(label).text} slider', role='slider',
                value=max(0.0, min(1.0, float(value))), state=_states(state)),
             text(S, Box(c.x1 - nw, c.y, nw, c.h), shown, 'count', align='right', name=f'{words(label).text} value')])
    return r


def stepper_row(S, box, label, shown, *, at_start=False, at_end=False, help=None, state=None, focus=False, name=None):
    """A setting that is a choice among listed values: label, then a plate with an arrow at each end and the value
    between (LR-K3 (3)). shown: the value's words."""
    shown = words(shown)
    r = _row(S, box, label, help, False, 'stepper', shown, state, focus, name)
    c = r.inner
    e = el(Box(c.x, c.cy - S.stepper_h / 2, c.w, S.stepper_h), f'{words(label).text} stepper', role='stepper', style='number',
           at_start=at_start or None, at_end=at_end or None, state=_states(state), **S.type('value'))
    shown.put(e); nest(r, [e])
    room = c.w - 2 * S.stepper_h - 2 * S.pad_s
    if not fits(S, shown, 'value', 'number', room, S.stepper_h):
        e.warn = f'value "{shown.text}" at {S.drawn("value"):g} pt does not fit its stepper ({room:g} pt between the arrows)'
    return r


def value_row(S, box, label, shown=None, *, tapped=False, help=None, state=None, focus=False, name=None):
    """A row with a label and, at its right end, a value in words; no control. tapped=True: the row opens its own
    view (Remap keys). tapped=False: a value that is only read (Language while there is one language)."""
    shown = None if shown is None else words(shown)
    r = _row(S, box, label, help, tapped, 'value', shown, state, focus, name)
    if shown is not None:
        c = r.inner
        nest(r, [text(S, c, shown, 'label', align='right', name=f'{words(label).text} value')])
    return r


def text_box(S, box, w=None, *, state=None, focus=False, name=None):
    """A text box (LR-K3 (7)): S.field_h high or more. w: what it holds, usually F(text, what)."""
    need(S, box, 'text box', h=S.field_h)
    e = el(box, name or 'text box', role='field', part='field.text', state=_states(state), focus=focus)
    if w is not None:
        w = words(w); e.update(style='small', align='left', pad=S.pad, **S.type('body')); w.put(e)
    return e


# ------------------------------------------------------------------ readouts: pills, badges, strips, pips, bars
def _sized(S, box, pw, ph, align, valign='center'):
    x = box.x if align == 'left' else box.x1 - pw if align == 'right' else box.cx - pw / 2
    y = box.y if valign == 'top' else box.y1 - ph if valign == 'bottom' else box.cy - ph / 2
    if pw > box.w + TOL: raise LayoutError(f'a plate {pw:g} pt wide does not fit its room of {box.w:g} pt')
    return Box(x, y, pw, ph)


def pill(S, box, w, *, icon=None, tone=None, align='left', valign='center', name=None):
    """A dark pill with a number or a short count. It is as wide as its words; the box is its room."""
    w = words(w); ph = S.grown(S.pill_h, 'count'); ih = r05(S.drawn('count') * 1.0)
    pw = math.ceil(width_of(S, w, 'count')) + (icon_w(icon, ih) + S.pad_s / 2 if icon else 0) + 2 * S.pad
    b = _sized(S, box, pw, ph, align, valign)
    e = el(b, name or w.label(), role='read', part='pill.dark', icon=icon_id(icon), icon_h=ih if icon else None,
           gap=r05(S.pad_s / 2) if icon else None, style=style_for('number', tone=tone), **S.type('count'))
    return w.put(e)


def coin_pill(S, box, amount, *, align='right', valign='center'):
    """The wallet: a coin and the gold, with thousands commas (GAME-PLAN-text.md line 42)."""
    return pill(S, box, Words('free', num(amount), what='gold in the wallet'), icon='coin', tone='gold', align=align, valign=valign)


def badge_h(S):
    """A badge's height: S.badge_h, and as much more as its word grows with the Text size (RULINGS-5 L2)."""
    return r05(S.badge_h * S.text_scale + 0.249)


def badge(S, box, w, *, gold=False, align='left', valign='top', name=None):
    """A small label tab on a card (New, Owned, Weapon). As wide as its word; the box is its room."""
    w = words(w); bh = badge_h(S); st = 'ink_tag' if gold else 'small_bold'      # RULINGS-5 L2: the word grows, and the plate with it
    bw = max(S.pt(44), math.ceil(width_of(S, w, 'badge', st)) + 2 * S.pad_s)
    e = el(_sized(S, box, bw, bh, align, valign), name or f'badge {w.text}', part='badge', state='gold' if gold else 'iron',
           style=st, **S.type('badge'))
    return w.put(e)


def strip_h(S):
    """The height of a section strip: S.strip_h, and as much more as its words grow with the Text size."""
    return r05(S.strip_h * (S.text_scale if S.scales('label') else 1) + 0.249)


def section_strip(S, box, w, *, gold=False, name=None):
    """A heading strip inside a list. Its height is strip_h(S); it takes the box's top."""
    w = words(w); b = box.top(strip_h(S))
    e = el(b, name or f'strip {w.text}', part='section.strip', state='gold' if gold else 'iron',
           style='button_on_gold' if gold else 'heading', align='left', pad=S.pad, **S.type('label'))
    return w.put(e)


def divider(S, box, name='divider'):
    """The gold rule with a diamond, centred in the box."""
    return part(box.centre(h=S.divider_h), 'divider', name=name)


def rule(S, box, across=True, name='rule'):
    """A hair line drawn by code: across the box's middle, or down it."""
    if across: return rect(Box(box.x, box.cy - 0.5, box.w, 1), INK['rule_h'], name=name)
    return rect(Box(box.cx - 0.5, box.y, 1, box.h), INK['rule_v'], name=name)


def pips_w(S, total): return total * S.pip + (total - 1) * r05(S.pip / 4)


def pips(S, box, filled, total=None, *, kind='diamond', align='left', name='pips'):
    """Marks that count: `filled` of `total` (rank diamonds, stars, stage dots). The box is their room."""
    if kind not in ('diamond', 'star', 'dot'): raise LayoutError('pips kind: diamond, star or dot')
    total = filled if total is None else total
    b = _sized(S, box, pips_w(S, total), S.pip, align); step = S.pip + r05(S.pip / 4)
    kids = [part(Box(b.x + i * step, b.y, S.pip, S.pip), 'pips', state=f'{kind} {"filled" if i < filled else "empty"}', name=f'pip {i + 1}')
            for i in range(total)]
    return group(b, kids, name)


def bar(S, box, value, *, track='bar.health.track', fill='bar.fill.red', marks=(), name='bar', inset=None):
    """A bar: the track part at the box, the fill cropped to `value` (0 to 1), marks at shares of its length."""
    i = r05(box.h * 0.15) if inset is None else inset
    well = box.inset(i)
    kids = [part(well, fill, name=f'{name} fill', amount=max(0.0, min(1.0, float(value))))]
    kids += [rect(Box(well.x + well.w * m - 0.5, well.y, 1, well.h), 'rgba(12,9,6,.8)', name=f'{name} mark {m:g}') for m in marks]
    return el(box, name, role='read', part=track, children=kids)


def _stat_rows(S, width, stats):
    """The plate's numbers as rows of (cell width, label, value). One row where every number fits side by side; each
    cell is as wide as its words need plus an equal share of the spare room, and a label may take a second line.
    Where the numbers do not fit one row (a larger text size, a narrow column) they take two rows or more (T1 (2))."""
    ls = [(L(lab, 'fine', lines=2), L(val, 'number', icon=ic)) for lab, val, ic in stats]
    per = len(ls)
    while True:
        rows = [ls[i:i + per] for i in range(0, len(ls), per)]; out = []
        for row in rows:
            for needs in ([max(v.width(S), lab.width(S)) + S.pad_s for lab, v in row], [v.width(S) + S.pad_s for lab, v in row]):
                spare = (width - 2 * S.pad_s - sum(needs)) / len(row)
                if spare >= 0: break
            out.append((spare, [(max(S.pad, n + spare), lab, v) for n, (lab, v) in zip(needs, row)]))
        if all(sp >= 0 for sp, _ in out) or per == 1: return [r for _, r in out]
        per = math.ceil(per / 2)


def _stat_row_h(S, row):
    return max(lab.h(S, cw - S.pad_s) + v.h(S, cw - S.pad_s) for cw, lab, v in row)


def stat_plate_h(S, stats, width):
    """The height a stat plate needs: S.stat_h, or more when a label takes two lines or the numbers take two rows
    (a larger text size)."""
    rows = _stat_rows(S, width, stats)
    return r05(max(S.stat_h, sum(_stat_row_h(S, r) for r in rows) + S.pad_s * (len(rows) + (1 if len(rows) > 1 else 0))))


def stat_plate(S, box, stats, *, name='stat plate'):
    """A plate of numbers: stats is a list of (label words, value words, icon or None), side by side with a rule
    between. Each number gets the width its words need. Cut its box with stat_plate_h()."""
    inner = box.inset(S.pad_s, 0); kids = []; rows = _stat_rows(S, box.w, stats)
    if stat_plate_h(S, stats, box.w) > box.h + 0.5:
        raise LayoutError(f'{name} needs {stat_plate_h(S, stats, box.w):g} pt and its box is {box.h:g} pt high: cut its box with w.stat_plate_h()')
    hs = [_stat_row_h(S, r) for r in rows]; edge = S.pad_s / 2 if len(rows) > 1 else 0     # clear of the frame's band
    spare = (box.h - 2 * edge - sum(hs)) / len(rows); y = box.y + edge
    for row, h in zip(rows, hs):
        band = Box(inner.x, y, inner.w, h + spare); y += h + spare
        for i, (c, (cw, lab, v)) in enumerate(zip(band.across([cw for cw, _, _ in row], 0), row)):
            tb = c.inset(S.pad_s / 2, 0)
            kids += _stack(S, tb, [(lab.h(S, tb.w), lambda b, lab=lab: lab.make(S, b, align='center', name=f'stat {lab.w.text} label')),
                                   (v.h(S, tb.w), lambda b, v=v, lab=lab: v.make(S, b, align='center', name=f'stat {lab.w.text} value'))])
            if i: kids.append(rule(S, Box(c.x - 0.5, band.y + band.h * 0.2, 1, band.h * 0.6), across=False, name=f'stat rule {lab.w.text}'))
    return el(box, name, role='read', part='plate.stat', children=kids)


# ------------------------------------------------------------------ slots, cards, rows
def slot(S, box, art=None, *, state=None, name='slot'):
    """An item slot, empty or holding painted art (a path from art/art_index.json)."""
    kids = [picture(box.inset(r05(box.w * 0.08)), art, name=f'{name} art', fit='contain')] if art else None
    return el(box, name, part='slot', state=_states(state), children=kids)


_FRAMES = {'dark': ('card.frame.dark', 'dark'), 'default': ('card.frame.default', 'parchment'),
           'gold': ('card.frame.gold', 'dark'), 'evolved': ('card.frame.evolved', 'parchment')}


def _badge_w(S, w, gold=False):
    return max(S.pt(44), math.ceil(width_of(S, words(w), 'badge', 'ink_tag' if gold else 'small_bold')) + 2 * S.pad_s)


def _badge_flow(S, badges, width):
    """Badges in a row from the left, onto a new row when the row is full. Returns ([(x, y)], height)."""
    x = y = 0; at = []; g = S.pad_s / 2
    for bw, gold in badges:
        wd = _badge_w(S, bw, gold)
        if x and x + wd > width + TOL: x = 0; y += badge_h(S) + g
        at.append((x, y)); x += wd + g
    return at, (y + badge_h(S) if badges else 0)


def _badges(S, box, badges, title):
    at, _ = _badge_flow(S, badges, box.w)
    return [badge(S, Box(box.x + x, box.y + y, box.w - x, badge_h(S)), bw, gold=g) for (x, y), (bw, g) in zip(at, badges)]


def card(S, box, *, frame='dark', art=None, name=None, lines=(), badges=(), state=None, focus=False, tapped=True,
         wide=None, well=False, label=None, art_size=None):
    """A card: frame, art, name, lines of words, badges. frame: dark (stock cards, tiles), default (the parchment
    level-up card), gold (the one card that leads a screen), evolved. wide=True is the row card (art left, words
    right); else the art is on top. name: words; lines: a list of L(...) or words; badges: a list of (words, gold):
    on a row card they stand in a row over the name, on a tall card over the top of the picture (PROPOSAL).
    A tapped card has the role `row` (S.row_h high or more). .inner is the room inside the frame.
    art_size: the picture's size (its side when wide, its height when on top), as choice_fit() gives it; left out,
    the picture takes the room the words leave."""
    pid, on = _FRAMES[frame]
    if tapped: need(S, box, 'tapped card', h=S.row_h)
    inner = box.inset(S.card_in); wide = box.w >= 1.6 * box.h if wide is None else wide
    nm = L(name, 'name', lines=2) if name is not None and not isinstance(name, L) else name
    ls = [_line(x) for x in lines]; kids = []

    def rows(width):
        r = []
        if wide and badges:         # a row card: the badges stand over the name, in the words' column, clear of the picture
            bh = _badge_flow(S, badges, width)[1]
            r.append((bh + S.pad_s / 2, lambda b: group(b.top(bh), _badges(S, b.top(bh), badges, title), f'{title} badges')))
        if nm: r.append((nm.h(S, width), lambda b: nm.make(S, b, on=on, align='left' if wide else 'center', name=f'{title} name')))
        for i, ln in enumerate(ls):
            r.append((ln.h(S, width), lambda b, ln=ln, i=i: ln.make(S, b, on=on, align='left' if wide else 'center', name=f'{title} line {i + 1}')))
        return r
    title = label or (nm.w.text if nm else 'card')
    if wide:
        tb = inner
        if art:
            a, tb = inner.cut_left(art_size or inner.h, S.pad_s)
            a = a.centre(h=min(a.h, a.w))
            if well: kids.append(part(a, 'well.art', name=f'{title} well'))
            kids.append(picture(a.inset(2 if well else 0), art, name=f'{title} art', fit='contain'))
        kids += _stack(S, tb, rows(tb.w))
    else:
        rs = rows(inner.w); wh = sum(h for h, _ in rs)
        a, tb = inner.cut_top(max(0, inner.h - wh - (S.pad_s / 2 if rs else 0)), S.pad_s / 2 if rs else 0)
        if art_size: a = a.centre(h=min(a.h, art_size))
        if art:
            if well: kids.append(part(a, 'well.art', name=f'{title} well'))
            kids.append(picture(a.inset(2 if well else 0), art, name=f'{title} art', fit='contain'))
        kids += _stack(S, tb, rs, valign='bottom')
    if badges and not wide: kids += _badges(S, inner, badges, title)       # a tall card: over the top of the picture
    e = el(box, f'card {title}', role='row' if tapped else None, part=pid, state=_states(state), focus=focus, children=kids)
    e.inner = inner
    return e


def card_h(S, width, cols=1, *, cards=None, lines=1, name_lines=2, art=0.55):
    """The height of a card with its art on top, one of `cols` across a room `width` wide: the art (`art` times as
    high as it is wide), the name and the lines under it. Use it as the cell height of a grid of cards.
    cards: one dict per card of what card() takes (name, lines); their words are measured, so the cards grow at a
    larger text size. Or give lines= and name_lines= alone."""
    cw = (width - S.gap * (cols - 1)) / cols - 2 * S.card_in
    wh = max(_card_words_h(S, c, cw) for c in cards) if cards else S.line_h('name', name_lines) + (S.line_h('small', lines) if lines else 0)
    return r05(2 * S.card_in + art * cw + S.pad_s / 2 + wh + 0.249)


def grid_cols(S, width, least, most=None, cards=None):
    """How many cards stand side by side across `width`: as many as are `least` pt wide or more, `most` at most.
    cards (dicts of what card() takes): a column is given up while a word of a card is wider than its cell, so a
    grid loses a column at a larger text size only when its words need it (T1 (2)). Without cards, a cell must be
    `least` times the text scale wide."""
    n = max(1, int((width + S.gap) // (least * (1 if cards else S.text_scale) + S.gap)))
    if most: n = min(n, most)
    while cards and n > 1:
        cw = (width - S.gap * (n - 1)) / n - 2 * S.card_in
        ok = True
        for c in cards:
            nm = c.get('name'); ls = [_line(x) for x in c.get('lines', ())]
            if nm is not None: ls.append(nm if isinstance(nm, L) else L(nm, 'name', lines=2))
            ok = ok and all(x.word_fits(S, cw) for x in ls)
        if ok: break
        n -= 1
    return n


def _plate_plan(S, width, r):
    """How a row plate lays its words in that width. r: a dict of what row_plate takes. The price or state stands at
    the right end; where a word of the name or of the effect is then wider than its room (a larger text size), it
    goes under the words (T1 (2): the row grows). Returns a dict: under, room, rw, nm, ef, rt, name_h, eff_h, right_h, h."""
    nm = r['name'] if isinstance(r['name'], L) else L(r['name'], 'name', lines=2)
    ef = _line(r.get('effect'), 'small', tone='dim', lines=3); rt = _line(r.get('right'), 'count'); marks = r.get('marks')
    fixed = r.get('right_w')
    rw = fixed if fixed is not None else max(rt.width(S) if rt else 0, pips_w(S, marks[1]) if marks else 0)
    base = width - 2 * S.pad_s - (S.row_h + S.pad_s if (r.get('art') or r.get('icon')) else 0)
    room = base - (rw + S.pad_s if rw else 0)
    under = bool(rw) and fixed is None and not (nm.word_fits(S, room) and (ef is None or ef.word_fits(S, room)))
    if under: room = base
    name_h = nm.h(S, room); eff_h = ef.h(S, room) if ef else 0
    right_h = max(rt.h(S, rw) if rt else 0, S.pip if marks else 0)
    h = S.pad_s + name_h + eff_h + ((S.pad_s / 2 + right_h) if under else 0)
    return dict(under=under, room=room, rw=rw, nm=nm, ef=ef, rt=rt, marks=marks, name_h=name_h, eff_h=eff_h, right_h=right_h,
                h=r05(max(S.row_h, h) + 0.249))


def row_plate_h(S, width=None, rows=None, *, lines=2, name_lines=1):
    """The height the rows of a list need, one height for all of them. Give the list's width and the rows as dicts
    of what row_plate takes (name, effect, right, marks, art or icon): the words are measured, so the rows grow at a
    larger text size. Or give lines= and name_lines= alone. Let the list scroll (Scroll) when the rows do not all
    fit; do not squeeze rows into the room that is left."""
    if rows: return max(_plate_plan(S, width, r)['h'] for r in rows)
    return r05(max(S.row_h, S.pad_s + S.line_h('name', name_lines) + (S.line_h('small', lines) if lines else 0)))


def row_plate(S, box, name, *, art=None, icon=None, effect=None, right=None, right_w=None, marks=None, tapped=True,
              state=None, focus=False, label=None):
    """A row of a list: icon or art in a slot, name, a line under it (the effect), and at the right end a price or a
    state (right=L(...)). tapped=False is a row that is only read. right_w keeps that much room at the right end
    free instead: put a control there with nest(row, w.button(S, row.right, ...)). .right is that room.
    marks=(filled, total) or (filled, total, kind) draws pips over the words at the right end (a rank).
    The name may take two lines and the effect three, more at a larger text size; where a word is then too wide
    for its room the price or state goes under the words. row_plate_h() gives the height all that needs."""
    p = _plate_plan(S, box.w, dict(name=name, art=art, icon=icon, effect=effect, right=right, right_w=right_w, marks=marks))
    nm, ef, rt, rw = p['nm'], p['ef'], p['rt'], p['rw']
    need(S, box, f'row "{nm.w.text}"', h=S.row_h if tapped else None)
    title = label or nm.w.text
    if p['h'] > box.h + 0.5:
        raise LayoutError(f'row "{title}" is {box.h:g} pt high and its words need {p["h"]:g}: '
                          f'give rows w.row_plate_h(S, width, rows) and put them in a w.Scroll')
    inner = box.inset(S.pad_s, S.pad_s / 2); kids = []
    if art or icon:
        side = min(inner.h, S.row_h)            # the slot is square and no larger than a row is high
        a, inner = inner.cut_left(side, S.pad_s); a = a.centre(side, side)
        kids.append(slot(S, a, art, name=f'{title} slot') if art else el(a, f'{title} icon', icon=icon_id(icon), icon_h=r05(a.h * 0.7)))
    rb = None
    rows = [(p['name_h'], lambda b: nm.make(S, b, name=f'{title} name'))]
    if ef: rows.append((p['eff_h'], lambda b: ef.make(S, b, name=f'{title} effect')))
    if rw and p['under']:
        def under(b):
            ks = []
            if marks: ks.append(pips(S, b.left(pips_w(S, marks[1])), marks[0], marks[1], kind=marks[2] if len(marks) > 2 else 'diamond', name=f'{title} marks'))
            if rt: ks.append(rt.make(S, b.right(b.w - (pips_w(S, marks[1]) + S.pad_s if marks else 0)), align='left', name=f'{title} right'))
            return group(b, ks, f'{title} state')
        rows.append((S.pad_s / 2 + p['right_h'], lambda b: under(b.bottom(p['right_h']))))
    elif rw:
        rb, inner = inner.cut_right(rw, S.pad_s); rb = Box(rb.x, box.y, rb.w, box.h)
        rr = [(S.pip, lambda b: pips(S, b, marks[0], marks[1], kind=marks[2] if len(marks) > 2 else 'diamond', align='right', name=f'{title} marks'))] if marks else []
        if rt: rr.append((rt.h(S, rw), lambda b: rt.make(S, b, align='right', name=f'{title} right')))
        kids += _stack(S, rb, rr, gap=S.pad_s / 2)
    kids += _stack(S, inner, rows)
    e = el(box, f'row {title}', role='row' if tapped else 'read', part='plate.row', state=_states(state), focus=focus, children=kids)
    e.inner = inner; e.right = rb
    return e


# ------------------------------------------------------------------ a screen that offers a choice (RULINGS-3 T1 (3))
class Fit:
    """What choice_fit() found: .cells (the cards' boxes), .art (the picture's size), .gap, .h (a card's height)."""


def _card_words_h(S, c, width, wide=False):
    nm = c.get('name'); nm = L(nm, 'name', lines=2) if nm is not None and not isinstance(nm, L) else nm
    bh = _badge_flow(S, c['badges'], width)[1] + S.pad_s / 2 if wide and c.get('badges') else 0
    return bh + (nm.h(S, width) if nm else 0) + sum(_line(x).h(S, width) for x in c.get('lines', ()))


def choice_fit(S, box, cards, *, across=False, art=None, valign='center'):
    """Boxes for the cards of a screen that offers a choice (level up, chest, a pick): every choice is in view with
    no scrolling at every text size on every shape (RULINGS-3 T1 (3)). cards: one dict per card of what card() takes
    (name, lines); their words are measured at this text size. across=False: one under the other, picture left.
    across=True: side by side, picture on top. art: the picture's size at its best (default 96 pt).
    To make them fit this gives up, in T1's order: the gap between cards from S.pad down to S.pad_min (8 pt), then
    the picture down to S.art_min (48 pt). It never makes type smaller. If they still do not fit it stops, and the
    writer reports the screen to the lead.
        fit = w.choice_fit(S, room, cards)
        for cell, c in zip(fit.cells, cards): scr.add(w.card(S, cell, frame='default', art_size=fit.art, **c))"""
    n = len(cards); art0 = art or S.pt(96)
    if not n: raise LayoutError('choice_fit: no cards')

    def plan(gap, a):
        if across:
            cw = (box.w - gap * (n - 1)) / n
            h = max(2 * S.card_in + a + S.pad_s / 2 + _card_words_h(S, c, cw - 2 * S.card_in) for c in cards)
            return max(h, S.row_h), max(h, S.row_h)
        iw = box.w - 2 * S.card_in - a - S.pad_s
        h = max(max(S.row_h, 2 * S.card_in + max(a, _card_words_h(S, c, iw, wide=True))) for c in cards)
        return h, n * h + gap * (n - 1)
    tries = [(g, art0) for g in _steps(S.pad, S.pad_min, 1)] + [(S.pad_min, a) for a in _steps(art0, S.art_min, 2)][1:]
    for gap, a in tries:
        h, total = plan(gap, a); h = r05(h + 0.249)
        total = h if across else n * h + gap * (n - 1)
        if total <= box.h + TOL:
            f = Fit(); f.art, f.gap, f.h = a, gap, h
            y = box.y if valign == 'top' else box.y1 - total if valign == 'bottom' else r05(box.cy - total / 2)
            if across: f.cells = Box(box.x, y, box.w, h).across(n, gap)
            else: f.cells = [Box(box.x, y + i * (h + gap), box.w, h) for i in range(n)]
            f.b = union(f.cells)
            return f
    raise LayoutError(f'{n} choices need {total:g} pt and the room is {box.h:g} pt high at text size {S.text_scale:g}, with the gap at '
                      f'{S.pad_min:g} pt and the picture at {S.art_min:g} pt. Type is not made smaller (RULINGS-3 T1 (3)): report this screen to the lead')


def _steps(a, b, step):
    out = []; v = a
    while v > b: out.append(v); v -= step
    return out + [b]


# ------------------------------------------------------------------ map node and caption ribbon (RULINGS-3 F12)
def node(S, box, state='open', number=None, *, focus=False, mark=None, name=None):
    """A level node on a land view: a tapped round control (LR-U16). The box is the node: square, S.seal (52 pt) across
    or more and S.node_max at most (56 pt on the phones: RULINGS-3 F12). state: cleared, current, open, locked.
    number: its number, F('3', 'level number'); it is part of the node and does not grow with the Text size.
    mark: an icon on a small round plate in its upper right corner, inside its box (found weapon, lord crown, boss):
    not a control."""
    if state not in ('cleared', 'current', 'open', 'locked'): raise LayoutError(f'node state: cleared, current, open or locked, not {state!r}')
    need(S, box, 'node', square=S.seal)
    if abs(box.w - box.h) > TOL or box.w > S.node_max + TOL:
        raise LayoutError(f'a node is square and {S.seal:g} to {S.node_max:g} across on {S.name} (RULINGS-3 F12), not {box.w:g} by {box.h:g}')
    e = el(box, name or f'node {words(number).text if number is not None else state}', role='seal', part='node', state=_states(state), focus=focus)
    if number is not None:
        # PROPOSAL: dark ink on the two gold faces, cream on the two dark ones (4.5 to 1 against either).
        words(number).put(e); e.update(style='number_ink' if state in ('cleared', 'current') else 'number', **S.type('mark'))
    if mark:
        m = Box(box.x1 - S.node_badge, box.y, S.node_badge, S.node_badge)       # inside the node's own box: a node at the page edge stays in the design box
        nest(e, [part(m, 'node.badge', name=f'{e["name"]} mark', icon=icon_id(mark), icon_h=r05(S.node_badge * 0.6))])
    return e


def _caption_lines(S, w, width, lines):
    return min(lines + (1 if S.text_scale > 1 else 0), lines_of(S, w, 'fine', width - 2 * S.pad))


def caption_h(S, w, width, lines=2):
    """The height of a caption ribbon that wide: S.ribbon_h (36 pt) or more, so that S.ribbon_pad (8 pt) stays free
    above and below its words (RULINGS-3 F12)."""
    return max(S.ribbon_h, r05(S.line_h('fine', _caption_lines(S, words(w), width, lines)) + 2 * S.ribbon_pad + 0.249))


def caption(S, box, w, *, lines=2, valign='top', name=None):
    """The caption ribbon (ribbon.caption): the game's one passing notice (teaching captions, land rules, Found
    weapon). The box is its room and gives its width; the ribbon is caption_h() high and set at the box's top,
    centre or bottom. Its words lie inside the design box, on up to `lines` lines (one more at a larger text size)."""
    w = words(w); h = caption_h(S, w, box.w, lines)
    if h > box.h + TOL: raise LayoutError(f'the caption needs {h:g} pt and its room is {box.h:g} pt high: cut the room with caption_h()')
    b = box.top(h) if valign == 'top' else box.bottom(h) if valign == 'bottom' else box.centre(h=h)
    n = _caption_lines(S, w, box.w, lines)
    return text(S, b, w, 'fine', lines=max(n, 1), pad=S.pad, name=name or f'caption {w.label()}', part='ribbon.caption', kind='read')


# ------------------------------------------------------------------ panels
def panel(S, box, title=None, *, close_x=False, title_role='head', tone=None, crest=False, parchment=False, name='panel'):
    """A panel: the frame with its floor, and a title at the top. close_x=True adds the X of LR-K5 (2) at the top
    right (for a panel that asks no question). .inner is the room for content, under the title."""
    pid = 'panel.parchment.frame' if parchment else 'panel.frame'; on = 'parchment' if parchment else 'dark'
    inner = box.inset(S.panel_in); kids = []
    if crest:
        cw, ch = {'upright_phone': (255, 67), 'sideways_phone': (200, 53), 'ipad': (300, 80), 'computer': (420, 110)}[S.name]   # kit order
        kids.append(part(Box(box.cx - cw / 2, box.y - ch * 0.35, cw, ch), 'panel.crest', name=f'{name} crest'))
    top = 0
    if close_x:
        tp = tap_h(S, S.icon); off = (tp - S.icon) / 2
        kids.append(close(S, Box(inner.x1 + off - tp, inner.y - off, tp, tp))); top = S.icon
    if title is not None:
        t = words(title); th = max(S.line_h(title_role), top)
        side = (S.icon + S.pad_s) if close_x else 0
        kids.append(text(S, Box(inner.x + side, inner.y, inner.w - 2 * side, th), t, (title_role, 'head', 'name') if title_role != 'head' else ('head', 'name'),
                         on=on, tone=tone, name=f'{name} title'))
        top = th
    e = el(box, name, part=pid, effect='panel_shadow', children=kids)
    e.inner = inner.cut_top(top, S.pad_s)[1] if top else inner
    return e


def tooltip(S, anchor, w, *, side=None, within=None, name='tooltip'):
    """The lock tip of LR-K6 (3): a small dark plate whose pointer faces `anchor` (the box of the locked thing),
    inside the design box, above the thing where there is room. w: the lock line's words (two lines at most).
    Only for a locked thing on a view with no detail area (a locked row of the Main menu). Where the view has a
    detail area (Store, Loadout, the Land view's level panel, the World Map's land tip) the lock line goes there, in
    place of the action: chrome.lock_line() (RULINGS-3 F3)."""
    w = words(w); within = within or S.box
    pw_, ph_ = S.pt(16), S.pt(8)                                        # PROPOSAL: the pointer, 16 by 8 pt (the part is 2 to 1)
    max_w = min(S.tip_max_w, within.w); room = max_w - 2 * S.pad
    n = min(2, lines_of(S, w, 'small', room))
    tw = min(max_w, math.ceil(width_of(S, w, 'small')) + 2 * S.pad + 2) if n == 1 else max_w
    th = max(S.tip_min_h, r05(S.line_h('small', n) + 2 * S.pad_s))
    if side is None:
        side = 'above' if anchor.y - ph_ - th >= within.y else 'below' if anchor.y1 + ph_ + th <= within.y1 else 'above'
    if side in ('above', 'below'):
        x = min(max(anchor.cx - tw / 2, within.x), within.x1 - tw)
        y = anchor.y - ph_ - th if side == 'above' else anchor.y1 + ph_
        px = min(max(anchor.cx, x + S.pad + pw_ / 2), x + tw - S.pad - pw_ / 2)
        ptr = Box(px - pw_ / 2, y + th - 1 if side == 'above' else y - ph_ + 1, pw_, ph_); rot = None if side == 'above' else 180
    elif side in ('left', 'right'):
        y = min(max(anchor.cy - th / 2, within.y), within.y1 - th)
        x = anchor.x - ph_ - tw if side == 'left' else anchor.x1 + ph_
        py = min(max(anchor.cy, y + S.pad_s + pw_ / 2), y + th - S.pad_s - pw_ / 2)
        cx = x + tw + ph_ / 2 - 1 if side == 'left' else x - ph_ / 2 + 1
        ptr = Box(cx - pw_ / 2, py - ph_ / 2, pw_, ph_); rot = 270 if side == 'left' else 90
    else: raise LayoutError('tooltip side: above, below, left or right')
    plate = Box(x, y, tw, th)
    if not within.contains(plate): raise LayoutError(f'the tooltip {plate.list()} does not fit inside {within.list()} on the {side} side')
    body = text(S, plate, w, 'small', lines=2, pad=S.pad, name=f'{name} words', part='tooltip', kind='read')
    g = group(union([plate, ptr]), [body, part(ptr, 'tooltip.pointer', name=f'{name} pointer', rotate=rot)], name)
    g.floats = True                     # a tooltip may lie over the controls near its anchor
    return g


# ------------------------------------------------------------------ a list that scrolls
class Scroll:
    """A list that scrolls: a window (box) on a taller content. Lay the rows in .content (its own space, from 0, 0),
    add them, then add the Scroll to the screen. The tool draws the scroll bar (LR-K3 (8)); its width is kept free.

        lst = w.Scroll(S, box, offset=120)
        for b in lst.rows(6, S.row_h): lst.add(w.row_plate(S, b, N(id)))
        scr.add(lst)
    """
    def __init__(self, S, box, *, offset=0, content_h=None, bar=True, name='list'):
        self.S, self.b, self.offset, self.name, self._h, self.kids = S, box, offset, name, content_h, []
        self.content = Box(0, 0, box.w - (2 * S.scroll_w if bar else 0), content_h or box.h)

    def rows(self, n, h, gap=None, top=0):
        gap = self.S.gap if gap is None else gap
        return [Box(0, top + i * (h + gap), self.content.w, h) for i in range(n)]

    def grid(self, cols, n, cell_h, gap=None, top=0):
        gap = self.S.gap if gap is None else gap
        return Box(0, top, self.content.w, 0).grid(cols, cell_h=cell_h, gap=gap, n=n)

    def add(self, *els):
        for e in els:
            if e is None: continue
            if isinstance(e, (list, tuple)): self.add(*e); continue
            b = Box(*e['box']) if 'box' in e else None
            if b and (b.x < -TOL or b.x1 > self.content.w + TOL or b.y < -TOL):
                raise LayoutError(f'"{e.get("name")}" {b.list()} lies outside the list\'s content (0 to {self.content.w:g} wide): '
                                  f'lay rows in lst.content, not in screen space')
            self.kids.append(e)
        return els[0] if len(els) == 1 else els

    def height(self):
        return self._h or max([self.b.h] + [e['box'][1] + e['box'][3] for e in self.kids if 'box' in e])

    def element(self):
        h = self.height()
        if self.offset > max(0, h - self.b.h) + TOL: raise LayoutError(f'the list is scrolled {self.offset:g} pt but can only scroll {max(0, h - self.b.h):g}')
        e = El(name=self.name, clip=True, box=self.b.list(), content_h=r05(h), children=list(self.kids)); e.b = self.b
        if self.offset: e['scroll'] = r05(self.offset)
        return e


# ------------------------------------------------------------------ run and computer pieces
def stick(S, cx, cy, size='m', push=(0, 0), name='touch stick'):
    """The touch stick of LR-K8, drawn by code: ring and knob. size: s, m or l. push: how far the knob is pushed from
    the centre, as shares of the ring's radius (-1 to 1 each way). It is not a control of the layout: it appears
    where the thumb lands, so it may leave the design box."""
    if not S.is_touch: raise LayoutError('the computer has no touch stick')
    d = {'s': S.stick_s, 'm': S.stick_m, 'l': S.stick_l}[size]; k = r05(d * 0.4); b = Box(cx - d / 2, cy - d / 2, d, d)
    kb = Box(cx + push[0] * d / 2 - k / 2, cy + push[1] * d / 2 - k / 2, k, k)
    return group(b.outset(max(0, k / 2)), [ring(b, INK['stick_dark'], 1, name='stick outer line'),
                                           ring(b.inset(1), INK['stick_cream'], 3, fill=INK['stick_in'], name='stick ring'),
                                           ellipse(kb, INK['knob'], stroke=INK['knob_rim'], stroke_w=2, name='stick knob')], name, bleed=True)


def cap(S, box, glyph, *, kind=None, state=None, name=None):
    """A key or controller cap with the device's own name of the button on it (GAME-PLAN-text.md line 647).
    kind: key.square, key.wide, cap.round, cap.bumper, cap.trigger, cap.small, cap.stick, cap.dpad. Left out: a key,
    square for one character and wide for more. It is S.cap_h high (more at a large text size)."""
    kind = kind or ('key.square' if len(str(glyph)) == 1 else 'key.wide')
    h = S.grown(S.cap_h, 'fine'); wd = h if kind in ('key.square', 'cap.round', 'cap.small', 'cap.stick', 'cap.dpad') else \
        max(h * 1.6, math.ceil(width_of(S, Words('free', str(glyph)), 'fine')) + 2 * S.pad_s)
    b = _sized(S, box, wd, h, 'left')
    e = el(b, name or f'cap {glyph}', part=kind, state=_states(state), style='small_bold', text=str(glyph), free=True, **S.type('fine'))
    return e


def legend(S, box, items, *, align='left', name='key legend'):
    """The key legend: caps and what they do, side by side. items: a list of (glyph or [glyphs], words) or
    (glyph, words, cap kind). The box is its room; it is S.cap_h high in it. Computer, or a touch shape with a
    controller."""
    kids = []; x = 0; h = S.grown(S.cap_h, 'fine')
    for it in items:
        glyphs, w = it[0], words(it[1]); kind = it[2] if len(it) > 2 else None
        for g in (glyphs if isinstance(glyphs, (list, tuple)) else [glyphs]):
            c = cap(S, Box(x, 0, 10000, h), g, kind=kind); kids.append(c); x = c.b.x1 + S.pad_s / 2
        tw = math.ceil(width_of(S, w, 'fine')) + 2
        kids.append(text(S, Box(x, 0, tw, h), w, 'fine', align='left', name=f'legend {w.text}')); x += tw + S.pad
    total = x - S.pad
    b = _sized(S, box, total, h, align)
    g = El(name=name, box=b.list(), role='read', children=kids); g.b = b
    return g


def placeholder(S, box, what):
    """A marked box for a thing that is not built yet (the HUD until dk/hud.py exists). Never on a finished screen."""
    return el(box, f'PLACEHOLDER {what}', fill=INK['placeholder'], stroke='rgba(200,120,255,.9)', stroke_w=1, bleed=True,
              children=[el(box, f'placeholder words {what}', text=str(what), free=True, style='small', **S.type('fine'))])
